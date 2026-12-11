# Epsilon Search Result Viewer

Epsilon Search Result Viewer is a Vue3 Single-Page Application (SPA) that displays results from the Epsilon Search API.

Each of Epsilon’s release environments (editorial, staging and production) is built from the same code. The settings that differ between them live in `.env.editorial`, `.env.staging` and `.env.production`.

## Installation

1. **Clone the Repository:**

       git clone git@github.com:cambridge-collection/epsilon-search-viewer.git
       cd epsilon-search-viewer

2. **Install Dependencies:**

       npm install

## Configuration

The runtime configuration is handled via the `src/implementationConfig.ts` file. This file contains key settings that are used throughout the application, including:

- **Debug Flag:**  
  A boolean (`debug`) that controls whether detailed logging is output to the console to aid development and troubleshooting.

- **API URL:**  
  `api_url` is read from `VITE_API_URL` in the environment's `.env` file. To develop against a local instance of the Epsilon Solr/Epsilon Search API, create a git-ignored `.env.editorial.local` containing `VITE_API_URL=http://localhost`. **This is currently the only way to test protected environments.**
  
- **Facets Definition:**  
  The `facet_key` object defines the facets available for filtering search results. `desired_facets` lists the facets shown in the sidebar; any facets named in the environment's `VITE_EXTRA_FACETS` (comma-separated) are appended to it. Extra facets missing from `facet_key` are skipped with a console warning.
  
  Each facet or subfacet definition includes:

  - The `name` of the URL parameter **[REQ]**,
  - `count` (not currently used) **‌[REC]**

If the facet is contains a nested facet, the following are required **‌[REQ]**:
  - `subfacet` contains the subfacet object of the facet
  - `alias` contains the alias used by the subfacet. This will be usually be set to match the name of the root facet.


Example snippet from `src/implementationConfig.ts`:

       /* Debug flag to control console logging */
       const debug: boolean = true
       
       /* API URL for the search backend */
       const api_url: string = import.meta.env.VITE_API_URL
       
       /* Facet definitions for the handling and display of URL facet parameters to UI facets */
       type Facet = {
         name: string;
         alias?: string;
         count: number;
         subfacet?: Record<string, Facet>;
       };
       
       const facet_key: Record<string, Facet> = {
         // Facet definitions go here...
         'f1-document-type': { name: 'Document type', count: 5 },
         'f1-author': { name: 'Author', count: 5 },
         'f1-addressee': { name: 'Addressee', count: 5 },
         'f1-correspondent': { name: 'Correspondent', count: 5 },
         'f1-decade': {
           name: 'Date', alias: 'f1-date', count: 999,
           subfacet: {
             'f1-decade-year': {
               name: 'Date', count: 999,
               subfacet: {
                 'f1-decade-year-month': {
                   name: 'Date', count: 999,
                   subfacet: {
                     'f1-decade-year-month-day': { name: 'Date', count: 999 }
                   }
                 }
               }
             }
           }
         },
         'f1-repository': { name: 'Repository', count: 5 },
              }
              
       export default {
         debug,
         api_url,
         facet_key
       }

## Development

To run the application in development mode with hot-reloading, using the editorial settings:

       npm run dev

Use `npm run dev:staging` or `npm run dev:production` for those environments' settings.

Once running, open your browser and navigate to `http://localhost:5173` (or the configured port) to view the application.

## Build

Build for a specific environment:

       npm run build:editorial
       npm run build:staging
       npm run build:production

The build refuses to run if the environment's `VITE_API_URL` is missing, points at `localhost` or `127.0.0.1`, or doesn't use `https://`. This catches a local override left in `.env.<environment>.local`.

The production-ready files will be generated in the `dist/` directory.

Every asset filename under `dist/assets/` carries a content hash, so the names change whenever the corresponding source changes. Only `search.html` has a stable name. Upload each release alongside the previous one rather than replacing its contents, since a visitor who already has the page open will still request the files named by the release they loaded.

## Project Structure

       epsilon-search-viewer-epsilon-editorial/
       ├── public/                         # Contains assets used by SPA
       └── src/                            # Contains SPA source
           ├── App.vue                     # Root Vue component
           ├── main.ts                     # Application entry point
           ├── implementationConfig.ts     # Search and configuration settings
           ├── router/
           │   └── index.ts               # Routing configuration
           ├── views/
           │   └── SearchResults.vue      # Main view for displaying search results
           ├── components/
           │   ├── ContributorDetails.vue # Output contributor details
           │   ├── FacetBlock.vue         # Output facet block
           │   ├── FacetItem.vue          # Individual facet item
           │   ├── ResultList.vue         # List container for search 
           │   │                            # results
           │   ├── ResultItem.vue         # Component for a single search result
           │   ├── NoResults.vue          # Component displayed when no results are found
           │   └── campl-page-header.vue  # Page header component
           └── lib/
               └── collections.ts          # Get Contributor data
               └── utils.ts                # Utility functions used
                                             # throughout the application

