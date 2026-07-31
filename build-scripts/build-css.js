/**
 * CSS Build Script
 * Minifies and bundles CSS files for production
 */

const CleanCSS = require('clean-css');
const fs = require('fs');
const path = require('path');

// Configuration
const config = {
    bundles: [
        {
            name: 'main',
            // Order matters: reset/tokens first, then typography, then theme,
            // then responsive/layout overrides, then print last so it only
            // patches what's already been declared above it.
            inputFiles: [
                'assets/styles/base/reset.css',
                'assets/styles/base/variables.css',
                'assets/styles/base/typography.css',
                'assets/styles/base/global-layout-spacing.css',
                'assets/styles/base/responsive.css',
                'assets/styles/base/lazy-loading.css',
                'assets/styles/components/*.css',
                'assets/styles/layout/*.css',
                'assets/styles/base/print.css'
            ],
            // This is the file every HTML page actually <link>s (assets/styles/min/main.min.css).
            // A prior "dist/css/main.min.css" target here was never referenced by any page and
            // had gone stale/orphaned as components/base files were added without a rebuild.
            outfile: 'assets/styles/min/main.min.css'
        }
    ],
    
    cleanCSSOptions: {
        // level 2's selector-restructuring optimizations have a known bug
        // class where compound selectors like ":root[data-theme=dark] .a .b"
        // get incorrectly collapsed down to just ".b", silently changing
        // what the rule matches (found via the theme toggle icons actually
        // rendering wrong - both showing at once - after a level 2 build).
        // level 1 only does safe, non-restructuring optimizations.
        level: 1,
        format: false,
        inline: ['all'],
        rebase: false
    }
};

/**
 * Get all CSS files matching pattern
 */
function getFilesRecursive(pattern) {
    const files = [];
    const dir = path.dirname(pattern);
    const filePattern = path.basename(pattern);
    
    if (!fs.existsSync(dir)) {
        return files;
    }
    
    if (filePattern.includes('*')) {
        // Wildcard pattern
        const dirFiles = fs.readdirSync(dir);
        const regex = new RegExp(filePattern.replace('*', '.*'));
        
        dirFiles.forEach(file => {
            if (regex.test(file)) {
                files.push(path.join(dir, file));
            }
        });
    } else {
        // Single file
        if (fs.existsSync(pattern)) {
            files.push(pattern);
        }
    }
    
    return files;
}

/**
 * Ensure every bundle's output directory exists
 */
function ensureOutputDirectories() {
    config.bundles.forEach(bundle => {
        const outDir = path.dirname(bundle.outfile);
        if (!fs.existsSync(outDir)) {
            fs.mkdirSync(outDir, { recursive: true });
            console.log(`✓ Created ${outDir} directory`);
        }
    });
}

/**
 * Build a single CSS bundle
 */
function buildBundle(bundle) {
    try {
        // Collect all CSS files
        let allFiles = [];
        bundle.inputFiles.forEach(pattern => {
            const files = getFilesRecursive(pattern);
            allFiles = allFiles.concat(files);
        });
        
        if (allFiles.length === 0) {
            console.log(`⚠️  Warning: No CSS files found for ${bundle.name} bundle`);
            return;
        }
        
        console.log(`📝 Processing ${allFiles.length} CSS files for ${bundle.name} bundle...`);
        
        // Read and concatenate all CSS
        let combinedCSS = '';
        allFiles.forEach(file => {
            const content = fs.readFileSync(file, 'utf8');
            combinedCSS += `/* ${path.basename(file)} */\n${content}\n\n`;
        });
        
        // Minify with CleanCSS
        const minified = new CleanCSS(config.cleanCSSOptions).minify(combinedCSS);
        
        if (minified.errors.length > 0) {
            console.error(`❌ Errors in ${bundle.name}:`, minified.errors);
            return;
        }
        
        if (minified.warnings.length > 0) {
            console.warn(`⚠️  Warnings in ${bundle.name}:`, minified.warnings);
        }
        
        // Write minified CSS
        fs.writeFileSync(bundle.outfile, minified.styles, 'utf8');
        
        const originalSizeKB = (Buffer.byteLength(combinedCSS, 'utf8') / 1024).toFixed(2);
        const minifiedSizeKB = (Buffer.byteLength(minified.styles, 'utf8') / 1024).toFixed(2);
        const savings = ((1 - (minifiedSizeKB / originalSizeKB)) * 100).toFixed(1);
        
        console.log(`✓ Built ${bundle.name} bundle: ${originalSizeKB} KB → ${minifiedSizeKB} KB (${savings}% smaller)`);
        
    } catch (error) {
        console.error(`❌ Error building ${bundle.name} bundle:`, error);
        process.exit(1);
    }
}

/**
 * Build all CSS bundles
 */
function buildAll() {
    console.log('🎨 Building CSS bundles...\n');
    
    ensureOutputDirectories();
    
    config.bundles.forEach(bundle => {
        buildBundle(bundle);
    });
    
    console.log('\n✅ CSS build complete!');
}

// Run build
buildAll();
