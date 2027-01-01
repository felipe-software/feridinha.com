"use client"

import InstallModal from "@/components/InstallModal"
import { useModalStore } from "@/hooks/useModalStore"
import { useEffect } from "react"

const InstallModalOpener = () => {
    const setModalPage = useModalStore((state) => state.setPage)

    useEffect(() => setModalPage({ jsx: <InstallModal /> }), [setModalPage])

    return null
}

export default InstallModalOpener
