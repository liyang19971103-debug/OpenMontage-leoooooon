import { Composition } from "remotion";
import { Scene, calculateMetadata, SceneProps } from "./Composition";

export const Root: React.FC = () => (
  <Composition
    id="OneDot"
    component={Scene}
    durationInFrames={2250}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{ audioFile: "music_master.wav", showHud: true } as SceneProps}
    calculateMetadata={calculateMetadata}
  />
);
