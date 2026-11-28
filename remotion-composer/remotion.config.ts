import { Config } from "@remotion/cli/config";

// Enable hardware-accelerated ANGLE (Metal on macOS) so WebGL/GLSL shaders render cleanly in headless Chromium
Config.setChromiumOpenGlRenderer("angle");
