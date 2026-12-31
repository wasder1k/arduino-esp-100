esptool --port COM5 chip_id
esptool --port COM5 --baud 115200 erase_flash
esptool --port COM5 --baud 115200 write_flash --flash_size 4MB 0x0000 firmware.bin
