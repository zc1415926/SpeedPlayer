import { registerRootComponent } from 'expo';
import { ExpoRoot } from 'expo-router';

// 必须导出根组件
export function App() {
  return <ExpoRoot />;
}

registerRootComponent(App);