// RC522: читаем UID карты и пускаем только «свою»
#include <SPI.h>
#include <MFRC522.h>

const int CS_PIN = D4;   // при старте HIGH = чип не выбран
const int RST_PIN = D0;  // GPIO16, обычный выход
MFRC522 rfid(CS_PIN, RST_PIN);

const byte ALLOWED_UID[4] = {0xDE, 0xAD, 0xBE, 0xEF}; // замени на свой

void dumpUid(byte *uid, byte size) {
  Serial.print("UID:");
  for (byte i = 0; i < size; i++) {
    Serial.print(" ");
    if (uid[i] < 0x10) Serial.print("0");
    Serial.print(uid[i], HEX);
  }
  Serial.println();
}

void setup() {
  Serial.begin(115200);
  SPI.begin();            // SCK D5, MISO D6, MOSI D7
  rfid.PCD_Init();
  Serial.print("RC522 version: ");
  Serial.println(rfid.PCD_ReadRegister(MFRC522::VersionReg), HEX);
  Serial.println("Поднеси карту");
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent()) return;
  if (!rfid.PICC_ReadCardSerial()) return;
  dumpUid(rfid.uid.uidByte, rfid.uid.size);
  bool ok = (rfid.uid.size == 4);
  for (byte i = 0; i < 4 && ok; i++) {
    if (rfid.uid.uidByte[i] != ALLOWED_UID[i]) ok = false;
  }
  Serial.println(ok ? "ACCESS OK" : "ACCESS DENIED");
  rfid.PICC_HaltA();      // чтобы карта не читалась повторно
  delay(300);
}
