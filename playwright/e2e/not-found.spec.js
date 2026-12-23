import { test, expect } from '@playwright/test'

test.describe('Pagina Inexistente', () => {
  test(
    'deve mostrar a página 404 em uma rota inexistente',
    { tag: '@PNF0001' },
    async ({ page }) => {
      await page.goto('/pagina-inexistente')
      await expect(page.getByText('/pagina-inexistente')).toBeVisible()
      await expect(page.getByText('404')).toBeVisible()
      await expect(page.getByText('Página Não Encontrada')).toBeVisible()
      await expect(page).toHaveURL(/\/pagina-inexistente/)
    }
  )

  test('deve voltar ao início a partir da página 404', { tag: '@PNF0002' }, async ({ page }) => {
    await page.goto('/pagina-inexistente')
    await expect(page.getByText('Voltar ao Início')).toBeVisible()
    await page.getByRole('button', { name: 'Voltar ao Início' }).click()
    await expect(page).toHaveURL('/')
  })

  test('deve ir para os anúncios a partir da página 404', { tag: '@PNF0003' }, async ({ page }) => {
    await page.goto('/pagina-inexistente')
    await expect(page.getByText('Ver Anúncios')).toBeVisible()
    await page.getByRole('button', { name: 'Ver Anúncios' }).click()
    await expect(page).toHaveURL('/board')
  })
})
