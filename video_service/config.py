import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "AI Video Generation Service"
    ENV: str = os.getenv("ENV", "development")
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    FAL_KEY: str = os.getenv("FAL_KEY", "")
    GOOGLE_VEO_API_KEY: str = os.getenv("GOOGLE_VEO_API_KEY", "")
    
    DEFAULT_AGRONOMIC_PROMPT: str = (
        "Photorealistic 4K cinematic footage of real agricultural wheat farming: "
        "The camera begins nestled deeply at soil level, revealing moist furrowed earth and textured wheat stalks "
        "with distinct node joints and ribbed ligules. Extreme macro close-ups of immature green wheat spikelets "
        "showing intricate awns, bristled palea, and tightly packed glumes catching direct morning sunlight with "
        "subtle subsurface scattering. The camera performs a smooth, steady, vertical crane ascent straight through "
        "the canopy, brushing past trembling wheat ears swayed by a light breeze. Clearing the field level, it "
        "smoothly angles downward into an expansive high-altitude drone top-down view of sprawling geometric farmland, "
        "displaying tractor tramlines, soil-moisture gradients, boundary irrigation ditches, and patchwork crop segments. "
        "Cinematic lighting, neutral color grade, photorealistic physics, zero motion blur, zero digital warping."
    )

settings = Settings()
