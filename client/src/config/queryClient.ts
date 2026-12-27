import { QueryClient } from "@tanstack/react-query";

export const createQueryClient = () =>
    new QueryClient({
        defaultOptions: {
            queries: {
                refetchOnWindowFocus: false,
                staleTime: Infinity,
            },
        },
    })

const queryClient = createQueryClient()

export default queryClient
