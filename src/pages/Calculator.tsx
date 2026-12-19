import { Tip } from '../components/Beginner'
import { CATEGORIES, METHODS, methodById } from '../data/methods'
import { RecipeActions, RecipeEditor, RecipeHeader } from '../components/RecipeEditor'
import { MethodArt } from '../components/MethodArt'
import { Card, SectionTitle, Select } from '../components/ui'
import { useStore } from '../store'

export function useRecipeSelect() {
  const { recipes, setSelectedId } = useStore()
  return (id: string) => {
    if (id.startsWith('__first:')) {
      const m = id.slice(8)
      setSelectedId(recipes.find((r) => r.methodId === m)?.id ?? 'v60-baseline')
    } else setSelectedId(id)
  }
}

export function recipeOptions(recipes: ReturnType<typeof useStore>['recipes'], methodId?: string) {
  return recipes
    .filter((r) => !methodId || r.methodId === methodId)
    .sort((a, b) => METHODS.findIndex((m) => m.id === a.methodId) - METHODS.findIndex((m) => m.id === b.methodId))
    .map((r) => ({ value: r.id, label: `${r.name}  ·  ${r.label}`, group: methodId ? undefined : `${CATEGORIES.find((c) => c.id === methodById(r.methodId).category)?.name} — ${methodById(r.methodId).name}` }))
}

export function CalculatorPage() {
  const { recipes, selectedId, navigate } = useStore()
  const select = useRecipeSelect()
  const recipe = recipes.find((r) => r.id === selectedId) ?? recipes[0]
  const method = methodById(recipe.methodId)

  return (
    <div className="animate-fade-up">
      <SectionTitle eyebrow="Interactive formula" title="Brew Calculator" />
      <Tip title="Cara pakai kalkulator" action={{ label: 'Baca panduan pemula', onClick: () => navigate('start') }}>
        <p>Cukup ubah <b>Coffee dose</b> (berat kopi). Air dan target tiap tuangan ikut menyesuaikan otomatis.</p>
        <p>Untuk mulai, biarkan resep <b>V60 Baseline</b>: 15 g kopi, 250 g air, 93°C. Setelah itu tekan <b>Buka di Timer</b>.</p>
      </Tip>
      <Card className="mb-5 flex flex-col gap-4 p-5 md:flex-row md:items-center">
        <MethodArt id={method.id} className="h-24 w-24 shrink-0" />
        <div className="min-w-0 flex-1 space-y-2">
          <Select label="Resep aktif" value={recipe.id} onChange={select} options={recipeOptions(recipes)} />
          <RecipeHeader recipe={recipe} />
        </div>
        <div className="md:max-w-[360px]">
          <RecipeActions recipe={recipe} onSelect={select} />
        </div>
      </Card>
      <p className="-mt-2 mb-5 text-xs text-muted">
        <b>Total Water = Coffee Dose × Brew Ratio</b> · <b>Brew Ratio = Total Water ÷ Coffee Dose</b>. Kalkulator mengikuti metode:{' '}
        <button className="font-semibold text-sage-dark underline underline-offset-2" onClick={() => navigate('methods', method.id)}>{method.name}</button>.
      </p>
      <RecipeEditor recipe={recipe} onStartTimer={() => navigate('timer')} />
    </div>
  )
}
