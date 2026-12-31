// RFID-замок: карта или касание TTP223 → реле на 3 с, LCD статус
#include <SPI.h>
#include <MFRC522.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

const int CS_PIN = D4;
const int RELAY_PIN = D0;  // D0 = GPIO16, обычный выход
const int TOUCH_PIN = D8;  // TTP223 в покое LOW — старт GPIO15 в порядке
LiquidCrystal_I2C lcd(0x27, 16, 2);
MFRC522 rfid(CS_PIN, UNUSED_PIN); // RST подключён к 3V3
const byte ALLOWED_UID[4] = {0xDE, 0xAD, 0xBE, 0xEF};
const uint32_t OPEN_MS = 3000;

uint32_t openedAt = 0;
bool doorOpen = false;

void show(const char *line1, const char *line2) {
  lcd.clear();
  lcd.setCursor(0, 0); lcd.print(line1);
  lcd.setCursor(0, 1); lcd.print(line2);
}

void openDoor(const char *who) {
  doorOpen = true;
  openedAt = millis();
  digitalWrite(RELAY_PIN, LOW); // реле модуля активное LOW
  Serial.print("OPEN by ");
  Serial.println(who);
  show("Door OPEN", who);
}

void setup() {
  Serial.begin(115200);
  digitalWrite(RELAY_PIN, HIGH); // реле выключено с первой строки
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(TOUCH_PIN, INPUT);
  Wire.begin(D2, D1);
  lcd.init();
  lcd.backlight();
  SPI.begin();
  rfid.PCD_Init();
  show("RFID lock", "Ready");
}

void loop() {
  if (doorOpen && (uint32_t)(millis() - openedAt) >= OPEN_MS) {
    doorOpen = false;
    digitalWrite(RELAY_PIN, HIGH);
    show("RFID lock", "Locked");
    Serial.println("LOCKED");
  }
  if (digitalRead(TOUCH_PIN) == HIGH && !doorOpen) {
    delay(50); // простой антидребезг касания
    if (digitalRead(TOUCH_PIN) == HIGH) openDoor("touch");
  }
  if (rfid.PICC_IsNewCardPresent() && rfid.PICC_ReadCardSerial()) {
    bool ok = rfid.uid.size == 4;
    for (byte i = 0; i < 4 && ok; i++) {
      if (rfid.uid.uidByte[i] != ALLOWED_UID[i]) ok = false;
    }
    if (ok) openDoor("card");
    else show("Card DENIED", "Try again");
    rfid.PICC_HaltA();
  }
}
