import { Switch } from "@/components/ExtensionModal/styles"

type SettingSwitchProps = { label: string; isOn: boolean; onToggle: () => void }

const SettingSwitch = ({ label, isOn, onToggle }: SettingSwitchProps) => (
    <Switch type="button" role="switch" aria-checked={isOn} onClick={onToggle}>
        {label}
        <span className="track" aria-hidden="true">
            <span className="thumb" />
        </span>
    </Switch>
)

export default SettingSwitch
