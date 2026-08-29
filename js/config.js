/* =========================================================
   PARALLEL — FRONTEND CONFIGURATION
   File: public/js/config.js
   FINAL VERSION
========================================================= */


/* =========================================================
   API BASE URL
========================================================= */

const API_URL = window.location.origin;


/* =========================================================
   APPLICATION CONFIG
========================================================= */

const APP_CONFIG = {

    appName: "Parallel",

    apiUrl: API_URL,

    endpoints: {

        /* Authentication */

        signup: "/api/auth/signup",

        login: "/api/auth/login",

        logout: "/api/auth/logout",

        profile: "/api/auth/profile",


        /* Couple / Shared Space */

        createSpace: "/api/spaces/create",

        joinSpace: "/api/spaces/join",

        getSpace: "/api/spaces/current"

    }

};


/* =========================================================
   API HELPER
========================================================= */

async function apiRequest(endpoint, options = {}) {

    const url = `${APP_CONFIG.apiUrl}${endpoint}`;

    const defaultOptions = {

        headers: {
            "Content-Type": "application/json"
        },

        credentials: "include"

    };


    const finalOptions = {

        ...defaultOptions,

        ...options,

        headers: {

            ...defaultOptions.headers,

            ...(options.headers || {})

        }

    };


    try {

        const response = await fetch(
            url,
            finalOptions
        );


        let data;


        try {

            data = await response.json();

        } catch (error) {

            data = {
                success: false,
                message: "Invalid server response."
            };

        }


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Something went wrong."
            );

        }


        return data;

    } catch (error) {

        throw error;

    }

}