import { List, ListDataSource, useSafeAreaInsets, View, type ListItem, type ListRenderers } from "nitro-ui-renderer"
import { useEffect, useLayoutEffect, useMemo, useState } from "react"
import HomeMessage from "@/components/gallery/HomeMessage"
import HighlightCard from "@/components/highlights/HighlightCard"
import HighlightOffer from "@/components/highlights/HighlightOffer"
import HighlightsGhost from "@/components/highlights/HighlightsGhost"
import { getDockSpace } from "@/components/tabs/TabDock"
import ActionButton from "@/components/ui/ActionButton"
import SectionTitle from "@/components/ui/SectionTitle"
import { refreshHighlights, useHighlights } from "@/highlights/store"
import type { Highlight, HighlightDays } from "@/highlights/types"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"
import refreshIcon from "@/icons/solar/restart-linear.svg"
import { useResume } from "@/launch/useResume"
import { openPhoto } from "@/photo/openPhoto"
import { colors } from "@/theme/colors"

type Rows = { title: string; hero: Highlight; highlight: Highlight; offer: null }

const OFFER: ListItem<Rows> = { type: "offer", key: "offer", data: null }

const toUpload = ({ name, mimeType }: Highlight): Upload => ({
    name,
    mimeType,
    size: 0,
    createdAt: "",
    albumId: null,
})

const getSection = (title: string, highlights: Highlight[]): ListItem<Rows>[] => {
    if (!highlights.length) return []
    const cards = highlights.map((data): ListItem<Rows> => ({ type: "highlight", key: `${title}-${data.name}`, data }))
    return [{ type: "title", key: title, data: title }, ...cards]
}

const getItems = ({ today, yesterday }: HighlightDays): ListItem<Rows>[] => {
    const [hero, ...extras] = today
    if (!hero) return []
    return [
        { type: "hero", key: `hero-${hero.name}`, data: hero },
        OFFER,
        ...getSection(messages.alsoToday, extras),
        ...getSection(messages.yesterdayHighlight, yesterday.slice(0, 1)),
        ...getSection(messages.alsoYesterday, yesterday.slice(1)),
    ]
}

const isSame = (before: { data: Highlight }, after: { data: Highlight }) =>
    before.data.credit === after.data.credit && before.data.mimeType === after.data.mimeType

type Props = { isFocused: boolean; onShowSteps: () => void }

const HighlightsScreen = ({ isFocused, onShowSteps }: Props) => {
    const { top, bottom } = useSafeAreaInsets()
    const { days, hasError } = useHighlights()
    const [source] = useState(
        () =>
            new ListDataSource<Rows>({ isContentEqualByType: { title: () => true, hero: isSame, highlight: isSame } }),
    )
    const [isRefreshing, setIsRefreshing] = useState(false)
    const bottomSpace = getDockSpace(bottom)

    useEffect(() => {
        if (isFocused) refreshHighlights()
    }, [isFocused])

    useResume(() => {
        if (isFocused) refreshHighlights()
    })

    useLayoutEffect(() => {
        if (days) source.replaceData(getItems(days))
    }, [days, source])

    const renderers = useMemo<ListRenderers<Rows>>(() => {
        const open = ({ name }: Highlight) => {
            const uploads = [...(days?.today ?? []), ...(days?.yesterday ?? [])].map(toUpload)
            openPhoto({ name, uploads, group: "highlights", onSettle: () => undefined })
        }
        return {
            title: ({ item }) => (
                <View layout={{ paddingTop: 12, paddingHorizontal: 16, paddingBottom: 12 }}>
                    <SectionTitle title={item.data} />
                </View>
            ),
            hero: ({ item }) => <HighlightCard isHero highlight={item.data} onOpen={() => open(item.data)} />,
            highlight: ({ item }) => <HighlightCard highlight={item.data} onOpen={() => open(item.data)} />,
            offer: () => <HighlightOffer onPress={onShowSteps} />,
        }
    }, [days, onShowSteps])

    const refresh = async () => {
        setIsRefreshing(true)
        await refreshHighlights()
        setIsRefreshing(false)
    }

    if (!days && !hasError) return <HighlightsGhost onShowSteps={onShowSteps} />
    if (!days?.today.length) {
        return (
            <HomeMessage title={days ? messages.noHighlights : messages.highlightsError} bottomSpace={bottomSpace}>
                <ActionButton icon={refreshIcon} label={messages.retry} onPress={refreshHighlights} />
            </HomeMessage>
        )
    }

    return (
        <List
            dataSource={source}
            renderers={renderers}
            showsVerticalScrollIndicator={false}
            contentPadding={{ bottom: bottomSpace }}
            refreshControl={{
                onRefresh: refresh,
                refreshing: isRefreshing,
                progressViewOffset: top,
                tintColor: colors.purple,
            }}
            layout={{ flex: 1 }}
        />
    )
}

export default HighlightsScreen
