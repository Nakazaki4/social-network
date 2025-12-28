import ErrorActions from "@/features/error/ErrorActions.client";
// import { notFound } from "next/navigation";

export default function notFoundPage() {
    return (
        <ErrorActions fallbackPath="/" />
    )
}