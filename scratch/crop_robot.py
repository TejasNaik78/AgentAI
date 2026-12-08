from PIL import Image
import numpy as np

# Load source image
src_path = "/Users/rohitsukale/.gemini/antigravity-ide/brain/9729b407-a4c5-4fef-a150-85e36844233d/.user_uploaded/media_1787772308678.jpg"
img = Image.open(src_path).convert("RGBA")
width, height = img.size

# Crop the robot portion (right ~58% of the image)
crop_x = int(width * 0.42)
robot_crop = img.crop((crop_x, 0, width, height))

# Create a smooth alpha gradient mask on the left edge so it fades seamlessly into the dark background
crop_w, crop_h = robot_crop.size
img_arr = np.array(robot_crop, dtype=np.float32)

fade_width = int(crop_w * 0.38)
for x in range(fade_width):
    factor = (x / fade_width) ** 1.8
    img_arr[:, x, 3] = img_arr[:, x, 3] * factor

result = Image.fromarray(img_arr.astype(np.uint8))
result.save("public/images/hero/hero-robot.png", "PNG")
print("Successfully generated public/images/hero/hero-robot.png", result.size)
