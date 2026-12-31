// Этап 17: один поток замеров HC-SR04 -> 4 фильтра.
// ECHO обязательно через делитель 1к+2к: 5 В на GPIO ESP8266 нельзя.
#include <Arduino.h>
const uint8_t TRIG = D5, ECHO = D6;
const int N_AVG = 8, N_MED = 5;
int avgBuf[N_AVG], avgIdx = 0;
long avgSum = 0;
int medBuf[N_MED], medIdx = 0;
float ema = 0;
bool emaInit = false, alarm = false;   // alarm — порог с гистерезисом

int readDistanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); // TRIG держат 10 мкс, не дольше
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000);   // 30 мс ~ 5 м
  if (us == 0) return -1;                          // нет эха — в фильтр не пускаем
  return (int)(us * 0.034 / 2.0);                  // 0,034 см/мкс при 20 °C
}

int median(int *a, int n) {
  int b[N_MED];
  for (int i = 0; i < n; i++) b[i] = a[i];
  for (int i = 1; i < n; i++) {                    // сортировка вставками: N=5
    int x = b[i], j = i - 1;
    while (j >= 0 && b[j] > x) { b[j + 1] = b[j]; j--; }
    b[j + 1] = x;
  }
  return b[n / 2];
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED_BUILTIN, OUTPUT);   // LED на плате: на NodeMCU активен LOW
  int first = readDistanceCm();   // заполняем буферы первым годным замером
  if (first < 2) first = 20;
  for (int i = 0; i < N_AVG; i++) avgBuf[i] = first;
  for (int i = 0; i < N_MED; i++) medBuf[i] = first;
  avgSum = (long)first * N_AVG;
  ema = first; emaInit = true;
}

void loop() {
  static uint32_t last = 0;
  if ((uint32_t)(millis() - last) < 200) return; // пауза > 60 мс обязательна
  last = millis();

  int d = readDistanceCm();
  if (d < 2 || d > 400) { Serial.println("d=0 (нет эха или мёртвая зона)"); return; }

  avgSum -= avgBuf[avgIdx]; avgBuf[avgIdx] = d; avgSum += d;
  avgIdx = (avgIdx + 1) % N_AVG;
  int mean = avgSum / N_AVG;

  medBuf[medIdx] = d; medIdx = (medIdx + 1) % N_MED;
  int med = median(medBuf, N_MED);

  if (!emaInit) { ema = d; emaInit = true; }
  ema = ema + 0.2 * (d - ema);

  // гистерезис: вкл при < 50, выкл при > 60 — LED не дёргается на границе
  if (ema < 50) alarm = true;
  else if (ema > 60) alarm = false;
  digitalWrite(LED_BUILTIN, alarm ? LOW : HIGH);

  Serial.printf("raw=%d mean=%d med=%d ema=%.1f led=%d\n", d, mean, med, ema, alarm);
}
