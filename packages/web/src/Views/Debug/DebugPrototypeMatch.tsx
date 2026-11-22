import PrototypeMatch from "@/Components/PrototypeMatchStuff/PrototypeMatch";
import ClassicLayout from "@/Layouts/ClassicLayout";

export default function DebugPrototypeMatch() {
    return (
        <ClassicLayout hideFooter>
            <main className="DebugPrototypeMatch fullHeight centered">
                <PrototypeMatch>
                </PrototypeMatch>
            </main>
        </ClassicLayout>
    )
}