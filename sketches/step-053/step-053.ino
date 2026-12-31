// Мелодия без delay(): loop остаётся живым, Serial отвечает
const int BUZZER_PIN = D5; // D5 свободен от страп-пинов
const int LED_PIN = D6;    // видимый ритм, если зуммера нет
const int NOTES[] = {262, 294, 330, 392, 523};
const int DUR[] = {180, 180, 180, 220, 500};
const int COUNT = 5;

int note = 0;
bool noteOn = false;
bool cycleDone = false;
uint32_t tMark = 0;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  tMark = millis();
}

void loop() {
  uint32_t now = millis();
  if (cycleDone) {
    if ((uint32_t)(now - tMark) >= 2000) { // пауза между повторами
      cycleDone = false;
      note = 0;
      tMark = now;
    }
    return;
  }
  if (!noteOn && (uint32_t)(now - tMark) >= 120) {
    tone(BUZZER_PIN, NOTES[note]); // пассивный зуммер; активный просто щёлкнет
    digitalWrite(LED_PIN, HIGH);
    noteOn = true;
    tMark = now;
  } else if (noteOn && (uint32_t)(now - tMark) >= (uint32_t)DUR[note]) {
    noTone(BUZZER_PIN);
    digitalWrite(LED_PIN, LOW);
    noteOn = false;
    tMark = now;
    note++;
    if (note >= COUNT) cycleDone = true;
  }
  // Serial работает во время мелодии
  if (Serial.available()) {
    while (Serial.available()) Serial.read();
    cycleDone = false; note = 0; noteOn = false; tMark = now;
  }
}
