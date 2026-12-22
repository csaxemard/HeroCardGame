import ClassicLayout from "@/Layouts/ClassicLayout";
import styled from "styled-components";

export default function Debug() {
    return (
        <ClassicLayout hideFooter>
            <StyledMain className="centered fullHeight">
                🦆
            </StyledMain>
        </ClassicLayout>
    )
}


const StyledMain = styled.main`
    margin-top: 20px;
    width: 90%;
    
    display: flex;
    justify-content: center;
    
` 