import showLogs from "./sub_web_pages/1_reuseable_components/ShowLogs.js";

if (showLogs === true)
{
    console.log("src/App.jsx");
}


import { useState } from 'react';

import {
    BrowserRouter,
    Routes,
    Route
} from 'react-router-dom';

import MainMenu from './sub_web_pages/2_main_menu/MainMenu';
import MLObservationDeck from "./sub_web_pages/3_ML_observation_deck/MLObservationDeck.jsx";
import CyberSecurityEncyclopedia from "./sub_web_pages/4_cybersecurity_encylepdia/CyberSecurityEncyclopedia.jsx";
import HelpAbout from './sub_web_pages/5_help_and_about/HelpAbout';
import {mainMenuPageString,
    mlObservationDeckPageString,
    cyberSecurityEncyclopediaPageString,
    helpAndAboutPageString}
    from "./sub_web_pages/1_reuseable_components/PageNameVars.js";


function App()
{

    const [darkMode, setDarkMode] = useState(true);

    return (
        <BrowserRouter
            basename="/educational_ML_powered_ids"
        >

            <Routes>

                <Route
                    path={mainMenuPageString}
                    element={
                        <MainMenu
                            darkMode={darkMode}
                            setDarkMode={setDarkMode}
                        />
                    }
                />

                <Route
                    path={mlObservationDeckPageString}
                    element={
                        <MLObservationDeck
                            darkMode={darkMode}
                            setDarkMode={setDarkMode}
                        />
                    }
                />

                <Route
                    path={cyberSecurityEncyclopediaPageString}
                    element={
                        <CyberSecurityEncyclopedia
                            darkMode={darkMode}
                            setDarkMode={setDarkMode}
                        />
                    }
                />

                <Route
                    path={helpAndAboutPageString}
                    element={
                        <HelpAbout
                            darkMode={darkMode}
                            setDarkMode={setDarkMode}
                        />
                    }
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
