import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { PendientesTab } from "@/components/PendientesTab";
import { MultiplicadorTab } from "@/components/MultiplicadorTab";
import { RuletonaTab } from "@/components/RuletonaTab";

const Index = () => {
  return (
    <div className="min-h-screen bg-primary flex flex-col items-center p-4 md:p-8">
      {/* Header - Fixed at top */}
      <header className="w-full max-w-7xl text-center py-6 md:py-8">
        <h1 className="text-6xl md:text-8xl lg:text-9xl font-kanit font-extrabold text-black tracking-tighter mb-4">
          UN POCO MÁS DE CINE
        </h1>
      </header>

      {/* Main content container with dark background */}
      <main className="flex-1 w-full max-w-7xl flex flex-col items-center justify-start py-8 md:py-12">
        <div className="w-full bg-background rounded-3xl shadow-2xl p-6 md:p-8 lg:p-12">
          <Tabs defaultValue="ruletona" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6 bg-secondary/50">
              <TabsTrigger
                value="pendientes"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                #FREEHACKKPO
              </TabsTrigger>
              <TabsTrigger
                value="multiplicador"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                #FREEHACKKPO
              </TabsTrigger>
              <TabsTrigger
                value="ruletona"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                #FREEHACKKPO
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pendientes" className="mt-0">
              <PendientesTab />
            </TabsContent>

            <TabsContent value="multiplicador" className="mt-0">
              <MultiplicadorTab />
            </TabsContent>

            <TabsContent value="ruletona" className="mt-0">
              <RuletonaTab />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <footer className="w-full text-black text-center py-4">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-base">
            Creado por HaCkKpO para Un Poco Mas de Cine | 2026
          </div>
          <div className="text-sm text-black/70 mt-1">
            Licencia Creative Commons Atribución-NoComercial 4.0 (CC BY-NC 4.0).
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
