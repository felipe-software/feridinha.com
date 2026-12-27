import LaunchSheet from "@/components/file/LaunchSheet"
import MainScreen from "@/components/MainScreen"
import Screen from "@/components/ui/Screen"
import { useLaunch } from "@/launch/launch"

const App = () => {
    const launch = useLaunch()
    if (!launch) return null
    return (
        <Screen key={launch.isShare ? launch.id : "main"}>
            {launch.isShare ? <LaunchSheet sharedText={launch.sharedText} sharedFile={launch.sharedFile} /> : <MainScreen />}
        </Screen>
    )
}

export default App
