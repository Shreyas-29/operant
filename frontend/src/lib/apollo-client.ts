import { ApolloClient, InMemoryCache, HttpLink, from, ApolloLink } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { onError } from "@apollo/client/link/error";

export const createApolloClient = (getToken?: () => Promise<string | null>) => {
    const httpLink = new HttpLink({
        uri: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/graphql/",
    });

    const authLink = setContext(async (_, { headers }) => {
        let token: string | null = null;

        if (getToken) {
            try {
                token = await getToken();
                if (token) {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    console.log("Clerk Token Payload:", payload);
                }
            } catch (e) {
                console.error("Error fetching Clerk token via hook", e);
            }
        } else if (typeof window !== "undefined" && (window as any).Clerk) {
            // Fallback for when hook is not available
            try {
                const session = (window as any).Clerk.session;
                if (session) {
                    token = await session.getToken();
                }
            } catch (e) {
                console.error("Error fetching Clerk token via window", e);
            }
        }

        return {
            headers: {
                ...headers,
                authorization: token ? `Bearer ${token}` : "",
            }
        }
    });

    const errorLink = onError(({ graphQLErrors, networkError }) => {
        if (graphQLErrors)
            graphQLErrors.forEach(({ message, locations, path }) =>
                console.log(
                    `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
                )
            );
        if (networkError) console.log(`[Network error]: ${networkError}`);
    });

    return new ApolloClient({
        link: from([errorLink, authLink, httpLink]),
        cache: new InMemoryCache(),
        defaultOptions: {
            query: {
                fetchPolicy: "cache-first",
            },
        },
    });
};

// For backward compatibility or server-side usage
export const apolloClient = createApolloClient();

