const python  = require("./python");
const javascript = require("./javascript");
const java = require("./java");
const typescript = require("./typescript");

const languages = { 
    python,
    javascript,
    java,    
    typescript,
};

const getLanguageConfig = (languageName) => { 
    const config = languages[languageName.toLowerCase()];
    if ( !config) { 
        throw new Error(`Unsupported lanague: ${languageName}`)
    }
    return config;
}

const getLanguageByExtension = (extension) => { 
    const ext = extension.toLowerCase().replace(/^\./, "");
    for ( const lang of Object.values(languages)) { 
        if ( lang.extension === ext) { 
            return lang;
        }
    }
    return null;
}

module.exports = { 
    languages,
    getLanguageConfig,
    getLanguageByExtension,
    python,
    javascript,
    java,
    typescript,
};