import { registerRootComponent } from "expo"
import { AppRegistry } from "react-native"
import App from "@/App"
import ShareSheet from "@/ShareSheet"

registerRootComponent(App)
AppRegistry.registerComponent("ShareSheet", () => ShareSheet)
