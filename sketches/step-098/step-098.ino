#include <SPI.h>
#include <MFRC522.h>

const uint8_t SS_PIN = D4, RST_PIN = D3, RELAY = D0;
MFRC522 rfid(SS_PIN, RST_PIN);
const uint8_t MY_UID[4] = {0x12, 0x34, 0x56, 0x78};  // замени на свой
bool locked = true;
uint32_t unlockMs = 0;

bool uidMatches(MFRC522::Uid& u) {
  if (u.size != 4) return false;
  for (uint8_t i = 0; i < 4; i++)
    if (u.uidByte[i] != MY_UID[i]) return false;
  return true;
}

void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
  pinMode(RELAY, OUTPUT);
  digitalWrite(RELAY, HIGH);            // активный LOW: охрана = реле выкл
  Serial.println(F("RC522 ready, prilozhi kartu"));
}

void loop() {
  if (!locked && (uint32_t)(millis() - unlockMs) >= 10000) locked = true;
  digitalWrite(RELAY, locked ? HIGH : LOW);

  if (!rfid.PICC_IsNewCardPresent()) return;
  if (!rfid.PICC_ReadCardSerial()) return;

  Serial.print(F("UID:"));
  for (uint8_t i = 0; i < rfid.uid.size; i++)
    Serial.printf(" %02X", rfid.uid.uidByte[i]);
  Serial.println();

  if (uidMatches(rfid.uid)) {
    locked = false;
    unlockMs = millis();
    Serial.println(F("svoya karta: ohrana snyata na 10 s"));
  }
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
}
