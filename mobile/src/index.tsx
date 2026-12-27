import { Application, renderRoot, ViewController, Window } from "nitro-ui-renderer"
import App from "@/App"
import { startLaunches } from "@/launch/launch"

startLaunches()

Application.registerRoot((scene) => {
    const controller = new ViewController()
    const unmount = renderRoot(<App />, controller, scene)
    const window = new Window(scene, controller)
    window.addOnClosedListener(unmount)
    return window
})
