// Этап 12: калибровка АЦП по двум точкам + скользящее среднее.
// Делитель 10к+10к от 3V3 даёт на A0 ~1,65 В -> raw ~527.
#include <Arduino.h>
const int N = 8;
int buf[N];
int idx = 0;
long sum = 0;
bool filled = false;

// Откалибруй под свою сборку по мультиметру:
const int RAW_MIN = 0;          // вход на GND
const int RAW_MAX = 959;        // ~3,0 В на A0 (3,0 / 3,2 * 1023)

int smooth(int v) {
  sum -= buf[idx];              // вычитаем старое значение на этом месте кольца
  buf[idx] = v;                 // кладём новое
  sum += v;                     // сумма всегда актуальна, без цикла по массиву
  idx = (idx + 1) % N;
  if (idx == 0) filled = true;  // буфер заполнен целиком
  return sum / N;
}

void setup() {
  Serial.begin(115200);
  delay(300);
  // чтобы первые значения не считались от нулей — заполняем буфер первым замером
  int first = analogRead(A0);
  for (int i = 0; i < N; i++) buf[i] = first;
  sum = (long)first * N;
  filled = true;
  Serial.println("raw | avg | %");
}

void loop() {
  int raw = analogRead(A0);
  int avg = smooth(raw);

  long pct = map(avg, RAW_MIN, RAW_MAX, 0, 100);
  pct = constrain(pct, 0, 100);    // map не ограничивает края

  // вольты считаем во float: map() режет дробную часть
  float volts = (avg - RAW_MIN) * 3.0 / (RAW_MAX - RAW_MIN);
  if (volts < 0) volts = 0;

  if (filled) Serial.printf("%4d | %4d | %3ld%%  (%.2f В)\n", raw, avg, pct, volts);
  delay(100);
}
