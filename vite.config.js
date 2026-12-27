import { existsSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

// Inventory at page load in development and at build time for offline use.
// The browser only requests files that exist, without bundling a second copy.
export default defineConfig({
  plugins:[{
    name:'local-asset-inventory',
    transformIndexHtml(){
      return ['photos','audio'].map(folder=>{
        const directory=new URL('./public/'+folder+'/',import.meta.url)
        const format=folder==='photos'?/\.(?:jpe?g|png|webp)$/i : /\.mp3$/i
        const files=existsSync(directory)?readdirSync(directory,{withFileTypes:true}):[]
        const content=files.filter(file=>file.isFile() && format.test(file.name))
          .map(file=>encodeURIComponent(file.name)).join(' ')
        return {tag:'meta',attrs:{name:'local-'+folder,content}}
      })
    }
  }]
})
