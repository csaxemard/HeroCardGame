import Match from "@/Components/Match/Match";
import ClassicLayout from "@/Layouts/ClassicLayout";

export default function DebugMatch() {
    return (
        <ClassicLayout hideFooter>
            <main className="View DebugMatch fullHeight" style={{ width: "100%", height: "100%", }}>
                <Match>
                </Match>
            </main>
        </ClassicLayout>
    )
}
