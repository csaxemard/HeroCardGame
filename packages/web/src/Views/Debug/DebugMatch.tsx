import Match from "@/Components/Match/Match";
import ClassicLayout from "@/Layouts/ClassicLayout";

export default function DebugPrototypeMatch() {
    return (
        <ClassicLayout hideFooter>
            <main className="DebugPrototypeMatch fullHeight centered">
                <Match>
                </Match>
            </main>
        </ClassicLayout>
    )
}