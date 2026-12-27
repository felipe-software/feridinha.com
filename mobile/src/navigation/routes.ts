import { useNavigation } from "@react-navigation/native"
import type { BlankStackNavigationProp } from "react-native-screen-transitions/react-navigation"

export type Routes = { Home: undefined; Photo: undefined }

export const useRoutes = () => useNavigation<BlankStackNavigationProp<Routes>>()
