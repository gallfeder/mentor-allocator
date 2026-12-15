import {HashRouter, Route, Routes} from "react-router-dom";
import ProjectHomepage from "./Pages/Home/ProjectHomepage";
import MallocStateProvider from "./Contexts/Malloc/States/MallocStateProvider";
import "./app.css"
import ProjectPage from "./Pages/Project/ProjectPage";
import DragDropProviderComp from "./Contexts/Dnd/DragDropProviderComp";
import LanguageProviderComp from "./Contexts/Language/LanguageProviderComp";
import AllocationUnitsProvider from "./Contexts/AllocationUnits/AllocationUnitsProvider";

const AppContent = () => {

    return (
        <div className="app">
            <Routes>
                <Route path="/" element={<ProjectHomepage/>}/>
                <Route path="projects/:projectId" element={<ProjectPage/>}/>
                <Route path="projects/:projectId/grade/:grade?" element={<ProjectPage/>}/>
            </Routes>
        </div>
    )

}

const App = () => {

    return (
        <HashRouter>
            <LanguageProviderComp>
                <MallocStateProvider>
                    <AllocationUnitsProvider>
                        <DragDropProviderComp>
                            <AppContent/>
                        </DragDropProviderComp>
                    </AllocationUnitsProvider>
                </MallocStateProvider>
            </LanguageProviderComp>
        </HashRouter>
    )

}

export default App;