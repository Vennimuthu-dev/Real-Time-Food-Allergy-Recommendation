# ocr_utils.py
import pytesseract
from PIL import Image
import base64
from io import BytesIO

def extract_text_from_base64(base64_str):
    image_data = base64.b64decode(base64_str)
    img = Image.open(BytesIO(image_data))
    text = pytesseract.image_to_string(img)
    return text
