import { NavigationContainer } from "@react-navigation/native"
import Transition from "react-native-screen-transitions"
import {
    createBlankStackNavigator,
    type BlankStackNavigationOptions,
} from "react-native-screen-transitions/react-navigation"
import HomeScreen from "@/components/HomeScreen"
import PhotoScreen from "@/components/photo/PhotoScreen"
import type { Routes } from "@/navigation/routes"
import { animatePhoto } from "@/photo/animatePhoto"

const Stack = createBlankStackNavigator<Routes>()

const HOME_OPTIONS: BlankStackNavigationOptions = { inactiveBehavior: "keep" }
const PHOTO_OPTIONS: BlankStackNavigationOptions = {
    gestureDirection: "vertical",
    gestureSensitivity: 2.5,
    gestureVelocityImpact: 0.5,
    screenStyleInterpolator: animatePhoto,
    transitionSpec: Transition.Specs.Zoom,
}

const HomeStack = () => (
    <NavigationContainer>
        <Stack.Navigator>
            <Stack.Screen name="Home" component={HomeScreen} options={HOME_OPTIONS} />
            <Stack.Screen name="Photo" component={PhotoScreen} options={PHOTO_OPTIONS} />
        </Stack.Navigator>
    </NavigationContainer>
)

export default HomeStack
