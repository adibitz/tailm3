'use client';

import React, { useState, useRef } from 'react';
import { Upload, Clipboard, Check, AlertCircle, Palette, Grid3X3, Layers, Moon, Sun, Copy, FileCode, CheckCircle2 } from 'lucide-react';
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ColorScheme {
  [key: string]: string;
}

interface PaletteTones {
  [key: string]: string;
}

interface MaterialTheme {
  description?: string;
  seed?: string;
  coreColors?: {
    primary?: string;
  };
  schemes: {
    light: ColorScheme;
    'light-medium-contrast': ColorScheme;
    'light-high-contrast': ColorScheme;
    dark: ColorScheme;
    'dark-medium-contrast': ColorScheme;
    'dark-high-contrast': ColorScheme;
  };
  palettes: {
    [key: string]: PaletteTones;
  };
}

const formatKeyName = (key: string) => {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
};

export default function ThemeBuilder() {
  const [theme, setTheme] = useState<MaterialTheme | null>(null);
  const [selectedLight, setSelectedLight] = useState<string>('light');
  const [selectedDark, setSelectedDark] = useState<string>('dark');
  const [useSeedColor, setUseSeedColor] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndSetTheme = (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString) as MaterialTheme;
      if (!parsed.schemes || !parsed.palettes) {
        throw new Error('Invalid Material Theme format: Missing schemes or palettes.');
      }
      setTheme(parsed);
      setError(null);
      toast.success("Theme loaded successfully!");
    } catch (err: any) {
      setError(err.message || 'Failed to parse JSON');
      setTheme(null);
      toast.error("Failed to load theme");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        validateAndSetTheme(content);
      };
      reader.readAsText(file);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      validateAndSetTheme(text);
    } catch (err) {
      setError('Could not read clipboard. Please paste manually.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        validateAndSetTheme(content);
      };
      reader.readAsText(file);
    }
  };

  const generateCSS = () => {
    if (!theme) return '';

    const lightScheme = theme.schemes[selectedLight as keyof typeof theme.schemes];
    const darkScheme = theme.schemes[selectedDark as keyof typeof theme.schemes];

    if (!lightScheme || !darkScheme) return '';

    const mapColors = (scheme: ColorScheme) => {
      const primaryValue = useSeedColor ? (theme.seed || scheme.primary) : scheme.primary;
      const sidebarPrimaryValue = useSeedColor ? (theme.seed || scheme.primary) : scheme.primary;

      return {
        '--background': scheme.background,
        '--foreground': scheme.onBackground,
        '--primary': primaryValue || '',
        '--primary-foreground': scheme.onPrimary,
        '--secondary': scheme.secondary,
        '--secondary-foreground': scheme.onSecondary,
        '--accent': scheme.primaryContainer,
        '--accent-foreground': scheme.onPrimaryContainer,
        '--card': scheme.surface,
        '--card-foreground': scheme.onSurface,
        '--popover': scheme.surfaceContainerLowest || scheme.surface,
        '--popover-foreground': scheme.onSurface,
        '--muted': scheme.surfaceContainer,
        '--muted-foreground': scheme.inverseSurface,
        '--border': scheme.outlineVariant,
        '--input': scheme.surfaceContainerHigh,
        '--ring': scheme.primaryContainer,
        '--destructive': scheme.error,
        '--destructive-foreground': scheme.onError,
        '--sidebar': scheme.surfaceContainerLow,
        '--sidebar-foreground': scheme.onBackground,
        '--sidebar-primary': sidebarPrimaryValue || '',
        '--sidebar-primary-foreground': scheme.onPrimary,
        '--sidebar-accent': scheme.primaryContainer,
        '--sidebar-accent-foreground': scheme.onPrimaryContainer,
        '--sidebar-border': scheme.outlineVariant,
        '--sidebar-ring': scheme.primaryContainer,
      };
    };

    const lightVars = mapColors(lightScheme);
    const darkVars = mapColors(darkScheme);

    const formatVars = (vars: Record<string, string>) => {
      return Object.entries(vars)
        .map(([key, value]) => `  ${key}: ${value};`)
        .join('\n');
    };

    return `:root {\n${formatVars(lightVars)}\n}\n\n.dark {\n${formatVars(darkVars)}\n}`;
  };

  const handleCopyCSS = () => {
    const css = generateCSS();
    navigator.clipboard.writeText(css);
    toast.success("Theme CSS copied to clipboard!");
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-12">
      {/* Upload/Paste Header */}
      <div className="flex flex-col items-center gap-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 text-xs font-bold uppercase tracking-widest border border-purple-100 dark:border-purple-800">
            <Palette className="w-3.5 h-3.5" />
            Theme Builder Pro
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight bg-linear-to-br from-zinc-900 via-zinc-800 to-zinc-500 dark:from-white dark:via-zinc-200 dark:to-zinc-500 bg-clip-text text-transparent">
            Refine Your Identity.
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Upload your Material 3 export and instantly transform it into a robust shadcn-compatible theme configuration.
          </p>
        </div>

        <Card 
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative group w-full max-w-3xl border-2 border-dashed transition-all duration-500 bg-linear-to-b from-white to-zinc-50/50 dark:from-zinc-950 dark:to-zinc-900/50
            ${isDragging ? 'border-purple-500 ring-4 ring-purple-500/10' : 'border-zinc-200 dark:border-zinc-800 hover:border-purple-500/50'}
          `}
        >
          <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" ref={fileInputRef} />
          
          <CardContent className="flex flex-col items-center justify-center py-16 px-8 space-y-8">
             <div className="relative">
                <div className="absolute -inset-6 bg-purple-500/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="relative bg-white dark:bg-zinc-900 p-5 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 group-hover:scale-110 transition-transform duration-500">
                  <Upload className="w-10 h-10 text-purple-500" />
                </div>
             </div>

             <div className="space-y-2">
                <h3 className="text-xl font-bold tracking-tight">Drop your Material Theme here</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium italic">Standard material-theme.json export supported</p>
             </div>

             <div className="flex flex-wrap items-center justify-center gap-4">
                <Button size="lg" onClick={() => fileInputRef.current?.click()} className="bg-zinc-900 dark:bg-white text-white dark:text-black hover:scale-105 transition-transform rounded-xl px-8">
                  Browse Files
                </Button>
                <div className="text-xs font-bold text-zinc-400 uppercase tracking-widest px-2">or</div>
                <Button variant="outline" size="lg" onClick={handlePaste} className="rounded-xl px-8 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all">
                  <Clipboard className="w-4 h-4 mr-2" />
                  Paste JSON
                </Button>
             </div>
          </CardContent>
        </Card>

        {error && (
          <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-bold animate-in zoom-in duration-500">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            {error}
          </div>
        )}
      </div>

      {theme && (
        <div className="space-y-20 animate-in fade-in slide-in-from-bottom-12 duration-1000 fill-mode-both">
          
          {/* Configuration Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            
            {/* Scheme Selection */}
            <Card className="rounded-[2.5rem] border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-2xl shadow-zinc-200/50 dark:shadow-none">
              <CardHeader className="bg-zinc-50/50 dark:bg-zinc-900/50 border-b border-zinc-100 dark:border-zinc-800 py-8 px-10">
                <CardTitle className="text-2xl">Refine Schemes</CardTitle>
                <CardDescription>Select the specific scheme variations for your theme.</CardDescription>
              </CardHeader>
              <CardContent className="p-10">
                 <Tabs defaultValue="light" className="w-full">
                   <TabsList className="grid w-full grid-cols-2 mb-8 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900 p-1.5">
                     <TabsTrigger value="light" className="rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:shadow-sm">
                       Light Schemes
                     </TabsTrigger>
                     <TabsTrigger value="dark" className="rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:shadow-sm">
                       Dark Schemes
                     </TabsTrigger>
                   </TabsList>
                   
                   <TabsContent value="light" className="space-y-3 mt-0">
                     {Object.keys(theme.schemes).filter(k => k.startsWith('light')).map(name => (
                        <button
                          key={name}
                          onClick={() => setSelectedLight(name)}
                          className={`w-full group flex items-center justify-between p-5 rounded-2xl border-2 transition-all duration-300
                            ${selectedLight === name 
                              ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-900/10' 
                              : 'border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700 bg-white dark:bg-zinc-950'}
                          `}
                        >
                          <div className="flex flex-col items-start gap-1">
                            <span className="font-bold text-sm capitalize">{name.replace(/-/g, ' ')}</span>
                            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Variation Matrix {name.split('-').length}</span>
                          </div>
                          {selectedLight === name && <div className="p-1.5 bg-purple-500 text-white rounded-full shadow-lg shadow-purple-500/30"><Check className="w-4 h-4" /></div>}
                        </button>
                     ))}
                   </TabsContent>

                   <TabsContent value="dark" className="space-y-3 mt-0">
                     {Object.keys(theme.schemes).filter(k => k.startsWith('dark')).map(name => (
                        <button
                          key={name}
                          onClick={() => setSelectedDark(name)}
                          className={`w-full group flex items-center justify-between p-5 rounded-2xl border-2 transition-all duration-300
                            ${selectedDark === name 
                              ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-900/10' 
                              : 'border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700 bg-white dark:bg-zinc-950'}
                          `}
                        >
                          <div className="flex flex-col items-start gap-1">
                            <span className="font-bold text-sm capitalize">{name.replace(/-/g, ' ')}</span>
                            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Variation Matrix {name.split('-').length}</span>
                          </div>
                          {selectedDark === name && <div className="p-1.5 bg-purple-500 text-white rounded-full shadow-lg shadow-purple-500/30"><Check className="w-4 h-4" /></div>}
                        </button>
                     ))}
                   </TabsContent>
                 </Tabs>
              </CardContent>
            </Card>

            {/* Export Section */}
            <div className="space-y-8 flex flex-col justify-between">
              <Card className="rounded-[2.5rem] flex-1 border-purple-500/20 bg-linear-to-br from-purple-50/50 via-white to-pink-50/50 dark:from-purple-950/10 dark:via-zinc-950 dark:to-zinc-900 shadow-2xl flex flex-col">
                 <CardHeader className="py-8 px-10 border-b border-purple-100/20">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center gap-3">
                          <div className="p-2.5 rounded-2xl bg-purple-500 text-white shadow-xl shadow-purple-500/20">
                            <FileCode className="w-5 h-5" />
                          </div>
                          Theme.css output
                        </CardTitle>
                      </div>
                      <Button size="lg" onClick={handleCopyCSS} className="rounded-2xl px-6 bg-purple-600 hover:bg-purple-700 text-white shadow-2xl shadow-purple-500/20 transition-all active:scale-95 font-bold">
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Code
                      </Button>
                    </div>
                 </CardHeader>
                 <CardContent className="p-10 flex-1 flex flex-col space-y-8">
                    <div className="flex items-center justify-between p-6 rounded-[2rem] bg-zinc-900 text-white border border-white/5">
                       <div className="space-y-1">
                         <Label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Global Seed Control</Label>
                         <h4 className="text-base font-bold">Use Core Seed Color</h4>
                         <p className="text-[10px] text-zinc-500">Always prioritize original brand HEX (#{theme.seed})</p>
                       </div>
                       <Switch checked={useSeedColor} onCheckedChange={setUseSeedColor} className="data-[state=checked]:bg-purple-500" />
                    </div>

                    <ScrollArea className="flex-1 w-full rounded-3xl bg-zinc-950 p-6 border-4 border-zinc-900/50 shadow-inner group relative">
                       <pre className="text-sm font-mono text-zinc-400 leading-relaxed selection:bg-purple-500/30">
                         {generateCSS()}
                       </pre>
                       <div className="absolute top-4 right-4 p-2 bg-zinc-800 rounded-lg border border-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                         <CheckCircle2 className="w-4 h-4 text-purple-400" />
                       </div>
                    </ScrollArea>
                 </CardContent>
                 <CardFooter className="py-6 px-10 bg-zinc-50 dark:bg-zinc-950/50 border-t border-zinc-100 dark:border-zinc-900/50 rounded-b-[2.5rem]">
                   <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Auto-generated mapping based on your selection</p>
                 </CardFooter>
              </Card>
            </div>
          </div>

          {/* Color Matrix Section */}
          <section className="space-y-10 pt-10">
            <div className="flex items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-8">
              <div className="space-y-1">
                <h2 className="text-3xl font-black tracking-tight">System Matrix</h2>
                <p className="text-zinc-500 text-sm font-medium">Visualization of every generated token across the palette.</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" className="rounded-full w-12 h-12"><Grid3X3 className="w-5 h-5" /></Button>
                <Button variant="outline" size="icon" className="rounded-full w-12 h-12"><Palette className="w-5 h-5" /></Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Object.entries(theme.schemes).map(([schemeName, colors]) => (
                <div key={schemeName} className="relative group p-1 rounded-[2.5rem] bg-linear-to-b from-zinc-200 to-transparent dark:from-zinc-800 transition-all duration-700 hover:scale-[1.02]">
                  <Card className="h-full rounded-[2.4rem] border-zinc-100 dark:border-zinc-900 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-3xl overflow-hidden shadow-sm">
                    <CardHeader className="bg-zinc-50/80 dark:bg-zinc-900/80 border-b border-zinc-100 dark:border-zinc-800/50 py-6 px-8">
                       <CardTitle className="text-lg capitalize tracking-tight flex items-center justify-between">
                         {schemeName.replace(/-/g, ' ')}
                         <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${schemeName.includes('dark') ? 'bg-zinc-800 text-zinc-400' : 'bg-purple-100 text-purple-600'}`}>
                            {schemeName.includes('dark') ? 'Dark' : 'Light'}
                         </span>
                       </CardTitle>
                    </CardHeader>
                    <ScrollArea className="h-[400px]">
                      <div className="p-4 space-y-1.5">
                        {Object.entries(colors).map(([colorKey, colorValue]) => (
                          <div 
                            key={colorKey} 
                            onClick={() => {
                              navigator.clipboard.writeText(colorValue);
                              toast.info(`Copied ${colorValue}`);
                            }}
                            className="flex items-center justify-between p-4 rounded-2xl hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all cursor-pointer group/item border border-transparent hover:border-zinc-200 dark:hover:border-zinc-800"
                          >
                            <div className="flex items-center gap-4 min-w-0">
                               <div className="w-12 h-12 rounded-2xl shadow-xl shrink-0 group-hover:scale-105 transition-transform" style={{ backgroundColor: colorValue }} />
                               <div className="flex flex-col min-w-0">
                                  <span className="text-xs font-black text-zinc-900 dark:text-zinc-50 tracking-tight leading-tight mb-1 truncate">{formatKeyName(colorKey)}</span>
                                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">{colorValue}</span>
                               </div>
                            </div>
                            <Copy className="w-4 h-4 text-zinc-300 opacity-0 group-hover/item:opacity-100 transition-all duration-300" />
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </Card>
                </div>
              ))}
            </div>
          </section>

          {/* Tonal Section */}
          <section className="space-y-12 pb-32">
             <div className="flex items-center gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-8">
                <div className="p-3 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-black">
                  <Layers className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-3xl font-black tracking-tight">Tonal DNA</h2>
                  <p className="text-zinc-500 text-sm font-medium">Core palette extraction across the luminosity spectrum.</p>
                </div>
             </div>

             <div className="grid gap-12">
               {Object.entries(theme.palettes).map(([paletteName, tones]) => (
                 <div key={paletteName} className="space-y-6">
                    <h3 className="text-sm font-black flex items-center gap-3 capitalize tracking-widest text-zinc-400">
                      <div className="w-4 h-1 rounded-full bg-purple-500" />
                      {paletteName.replace(/-/g, ' ')}
                    </h3>
                    <div className="grid grid-cols-5 sm:grid-cols-10 md:grid-cols-18 lg:grid-cols-19 gap-2">
                       {Object.entries(tones)
                          .sort(([a], [b]) => Number(a) - Number(b))
                          .map(([tone, value]) => (
                            <div key={tone} className="space-y-2 group/tone">
                               <div 
                                 className="w-full aspect-square rounded-2xl shadow-sm border border-zinc-200/10 cursor-pointer hover:scale-110 active:scale-95 transition-all duration-300"
                                 style={{ backgroundColor: value }}
                                 onClick={() => {
                                   navigator.clipboard.writeText(value);
                                   toast.info(`${paletteName} ${tone} copied`);
                                 }}
                               />
                               <span className="block text-center text-[10px] font-bold text-zinc-400 group-hover/tone:text-zinc-900 dark:group-hover/tone:text-zinc-200 transition-colors">{tone}</span>
                            </div>
                       ))}
                    </div>
                 </div>
               ))}
             </div>
          </section>
        </div>
      )}
    </div>
  );
}
