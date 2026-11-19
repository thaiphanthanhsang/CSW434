import type { CodegenTypes, TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export type HeadingEvent = { azimuth: number };
export interface Spec extends TurboModule {
  isAvailable(): boolean;
  start(): void;
  stop(): void;
  readonly onHeading: CodegenTypes.EventEmitter<HeadingEvent>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeCompass');
