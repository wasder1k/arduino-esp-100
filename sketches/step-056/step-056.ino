// Автосвет: HC-SR04 ближе 60 см → реле (активный LOW) на 5 секунд
const int TRIG_PIN = D5;
const int ECHO_PIN = D6;  // через делитель 1к+2к: 5 В → 3,3 В
const int RELAY_PIN = D7; // IN реле, активный LOW
const int NEAR_CM = 60;
const int HOLD_MS = 5000;
const uint32_t READ_PERIOD = 200; // ≥60 мс между замерами

uint32_t lastRead = 0;
uint32_t lastSeen = 0;
bool lampOn = false;

long readCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);   // 10 мкс — импульс запуска
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000UL);
  if (us == 0) return -1;         // нет эха — не считаем нулём см
  return (long)(us * 0.034 / 2);
}

void setLamp(bool on) {
  lampOn = on;
  digitalWrite(RELAY_PIN, on ? LOW : HIGH); // LOW = катушка под током
  Serial.print("lamp=");
  Serial.println(on ? "ON" : "OFF");
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  digitalWrite(RELAY_PIN, HIGH); // сначала HIGH, потом OUTPUT
  pinMode(RELAY_PIN, OUTPUT);
  Serial.println("Auto-light ready");
  lastRead = millis();
}

void loop() {
  if ((uint32_t)(millis() - lastRead) >= READ_PERIOD) {
    lastRead = millis();
    long cm = readCm();
    Serial.print("cm=");
    Serial.println(cm);
    if (cm > 2 && cm < NEAR_CM) {
      lastSeen = millis();
      if (!lampOn) setLamp(true);
    }
  }
  if (lampOn && (uint32_t)(millis() - lastSeen) >= HOLD_MS) {
    setLamp(false);
  }
}
