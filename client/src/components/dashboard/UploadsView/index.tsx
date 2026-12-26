import { subpageTransition } from "@/components/PageTransition"
import { useModalStore } from "@/hooks/useModalStore"
import { UPLOADS_VIEW_COOKIE } from "@/config/cookies"
import { useUpdateUpload } from "@/hooks/queries/useUserDataQuery"
import { useCookiePreference } from "@/hooks/useCookiePreference"
import useUserData from "@/hooks/useUserData"
import { Upload } from "@/hooks/useUserDataStore"
import { parseUploadsViewMode, type DashboardView, type UploadsViewMode } from "@/lib/dashboardViews"
import { UploadsBox } from "@/components/dashboard/styles"
import { UploadFilter } from "@/components/dashboard/UploadsView/UploadsFilterDropdown"
import { UploadsTitle } from "@/components/dashboard/UploadsView/UploadsTitle"
import { UploadsViewGrid } from "@/components/dashboard/UploadsView/UploadsViewGrid"
import { UploadsViewTable } from "@/components/dashboard/UploadsView/UploadsViewTable"
import { ViewFileModal } from "@/components/ViewFileModal"
import apiService from "@/services/api"
import SelectionArea from "@viselect/vanilla"
import { useInView } from "motion/react"
import { useTranslations } from "next-intl"
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { LuFolderOpen, LuLayoutGrid, LuTable } from "react-icons/lu"
import { toast } from "react-toastify"
import useMeasure from "react-use-measure"

export const UploadsView = memo(
    ({
        handleChangeView,
        initialView,
    }: {
        handleChangeView: (view: DashboardView) => void
        initialView: UploadsViewMode
    }) => {
        const updateUpload = useUpdateUpload()
        const uploads = useUserData({ refetchOnMount: false }).data?.uploads
        const t = useTranslations("Dashboard")
        const [measureRef_, size] = useMeasure()
        const measureRef = useRef<HTMLDivElement>(null)
        const isInView = useInView(measureRef, { initial: true })
        const selectionRef = useRef<SelectionArea | null>(null)

        useEffect(() => {
            if (!measureRef.current) return
            measureRef_(measureRef.current)
        }, [measureRef])

        const [currentView, setView] = useCookiePreference(
            UPLOADS_VIEW_COOKIE,
            parseUploadsViewMode,
            initialView,
        )
        const [isMounted, setIsMounted] = useState(false)

        useEffect(() => setIsMounted(true), [])

        const [filter, setFilter] = useState<UploadFilter>("ALL")

        const items = useMemo(
            () =>
                uploads
                    ?.filter((d) => !Boolean(d.deletedAt))
                    .filter((d) => {
                        if (filter === "ALL") return true
                        if (filter === "IMPORTED") return Boolean(d.origin)
                        return d.origin === filter
                    })
                    .toSorted(
                        (a, b) =>
                            new Date(b.createdAt).getTime() -
                            new Date(a.createdAt).getTime()
                    ) || [],
            [uploads, filter]
        )
        const boxRef = useRef<HTMLDivElement>(null)

        const [selected, setSelected] = useState<Set<string>>(() => new Set())

        const handleFilterChange = useCallback((newFilter: UploadFilter) => {
            if (newFilter === filter) return
            setFilter(newFilter)
            setSelected(new Set())
        }, [filter])

        const { setPage } = useModalStore()

        const handleDelete = useCallback(
            async (deleteCode: string) => {
                const response = await apiService.deleteUpload(deleteCode)
                if (response.success) {
                    updateUpload(response.data!)
                    toast.success(t("fileDeleted"))
                    return
                }

                toast.error(response.error)
            },
            [t, updateUpload]
        )

        const handleOpenInspectionModal = useCallback(
            (upload: Upload) => {
                setPage({ jsx: <ViewFileModal file={upload} /> })
            },
            [setPage]
        )

        const toggleView = useCallback(() => {
            setView(currentView === "table" ? "grid" : "table")
        }, [currentView, setView])

        const handleViewAlbums = useCallback(() => {
            handleChangeView("albuns")
        }, [handleChangeView])

        const folderOpenIcon = useMemo(() => <LuFolderOpen />, [])

        const viewToggleIcon = useMemo(
            () => (currentView === "table" ? <LuLayoutGrid /> : <LuTable />),
            [currentView]
        )

        const handleDeselect = useCallback(() => {
            const selectables = selectionRef.current
                ?.getSelectables()
                .filter(
                    (d) =>
                        d.getAttribute("data-key") && d.ariaSelected === "true"
                )

            selectables?.forEach((d) => {
                selectionRef.current?.deselect(d)
            })
        }, [selected])

        const uploadsTitleProps = {
            itemsCount: items.length,
            currentView: currentView,
            filter,
            onFilterChange: handleFilterChange,
            selected: selected,
            setSelected: setSelected,
            onViewAlbums: handleViewAlbums,
            onToggleView: toggleView,
            folderOpenIcon,
            viewToggleIcon,
            handleDeselect,
            selectionRef,
        }

        return (
            <UploadsBox {...subpageTransition} ref={boxRef}>
                <UploadsTitle ref={measureRef} {...uploadsTitleProps} />
                {isMounted && createPortal(
                    <UploadsTitle
                        {...uploadsTitleProps}
                        size={size}
                        isVisible={!isInView}
                        isPortal={true}
                    />,
                    document.body
                )}
                {filter !== "ALL" && items.length === 0 && <p>{t("noFilteredUploads")}</p>}
                {currentView === "table" && items.length > 0 && (
                    <UploadsViewTable
                        currentData={items}
                        handleDelete={handleDelete}
                    />
                )}
                {currentView === "grid" && items.length > 0 && (
                    <UploadsViewGrid
                        key={filter}
                        // handleSelection={handleSelection}
                        parentRef={boxRef}
                        currentData={items}
                        handleDelete={handleDelete}
                        handleInspect={handleOpenInspectionModal}
                        // selected={selected}
                        setSelected={setSelected}
                        selectionRef={selectionRef}
                    />
                )}
            </UploadsBox>
        )
    }
)
