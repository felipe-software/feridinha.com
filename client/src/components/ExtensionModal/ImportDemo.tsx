import ImportIcon from "@/components/ExtensionModal/ImportIcon"
import SamplePost from "@/components/ExtensionModal/SamplePost"
import { Copied, Demo, ImportButton, Lens, Magnified, Miniature } from "@/components/ExtensionModal/styles"
import { useReducedMotion } from "motion/react"
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"

const STEPS = {
    idle: { next: "loading", delay: 4500 },
    loading: { next: "done", delay: 1700 },
    done: { next: "idle", delay: 2500 },
} as const

const ImportDemo = ({ isMissing }: { isMissing: boolean }) => {
    const t = useTranslations("Extension")
    const isStill = useReducedMotion() || isMissing
    const [state, setState] = useState<keyof typeof STEPS>("idle")

    useEffect(() => {
        if (state === "idle" && isStill) return
        const { next, delay } = STEPS[state]
        const timer = setTimeout(() => setState(next), delay)
        return () => clearTimeout(timer)
    }, [state, isStill])

    return (
        <Demo $isMissing={isMissing}>
            <div className="focus">
                <Miniature aria-hidden="true">
                    <SamplePost
                        importButton={
                            <ImportButton as="span">
                                <ImportIcon />
                            </ImportButton>
                        }
                    />
                </Miniature>
                <Lens>
                    <Magnified>
                        <SamplePost
                            importButton={
                                <ImportButton
                                    className="active"
                                    type="button"
                                    aria-label={t("playDemo")}
                                    disabled={isMissing}
                                    onClick={() => state === "idle" && setState("loading")}
                                >
                                    <ImportIcon state={state} />
                                </ImportButton>
                            }
                        />
                    </Magnified>
                </Lens>
                <Copied $isShown={state === "done"} aria-hidden="true">
                    {t("linkCopied")}
                </Copied>
            </div>
        </Demo>
    )
}

export default ImportDemo
