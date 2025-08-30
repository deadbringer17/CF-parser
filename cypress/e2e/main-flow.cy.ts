describe('CF Parser - Main Flow', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.wait(1000) // Wait for page to fully load
  })

  it('should complete the full CSV processing workflow', () => {
    // Test homepage load
    cy.contains('CF Parser').should('be.visible')
    cy.contains('Carica il tuo file CSV').should('be.visible')

    // Upload CSV file
    cy.get('input[type="file"]').should('exist')
    cy.fixture('test_data.csv').then(fileContent => {
      cy.get('input[type="file"]').selectFile({
        contents: Cypress.Buffer.from(fileContent),
        fileName: 'test_data.csv',
        mimeType: 'text/csv'
      }, { force: true })
    })

    // Wait for file to be processed and button to be enabled
    cy.get('button').contains('Elabora', { timeout: 10000 })
      .should('be.visible')
      .should('not.be.disabled')

    // Configure options (if available)
    cy.get('body').then($body => {
      if ($body.find('[data-testid="validate-existing"]').length > 0) {
        cy.get('[data-testid="validate-existing"]').check()
      }
    })

    // Click process button
    cy.get('button').contains('Elabora').click()

    // Should navigate to results page
    cy.url({ timeout: 30000 }).should('include', '/results')
    cy.wait(2000) // Wait for page to stabilize
    cy.contains('Risultati Elaborazione').should('be.visible')

    // Check that results table is displayed
    cy.get('table').should('be.visible')
    cy.get('tbody tr').should('have.length.at.least', 1)

    // Check that some data is displayed
    cy.get('tbody tr').first().within(() => {
      cy.get('td').should('have.length.at.least', 3)
    })

    // Test export functionality
    cy.get('button').contains('Esporta', { timeout: 10000 }).should('be.visible').click()
    cy.url().should('include', '/export')
    cy.contains('Esporta').should('be.visible')
  })

  it('should handle invalid file upload gracefully', () => {
    // Try to upload a non-CSV file
    cy.get('input[type="file"]').selectFile({
      contents: Cypress.Buffer.from('This is not a CSV file'),
      fileName: 'invalid.txt',
      mimeType: 'text/plain'
    }, { force: true })

    // Process button should remain disabled or show error
    cy.get('button').contains('Elabora').should('be.disabled')
  })

  it('should validate required CSV columns', () => {
    // Upload CSV with missing columns
    const invalidCsv = 'name,surname\nMario,Rossi'
    cy.get('input[type="file"]').selectFile({
      contents: Cypress.Buffer.from(invalidCsv),
      fileName: 'invalid_columns.csv',
      mimeType: 'text/csv'
    }, { force: true })

    // Should show error or keep button disabled
    cy.get('button').contains('Elabora').should('be.disabled')
  })

  it('should handle empty CSV file', () => {
    // Upload empty CSV
    const emptyCsv = 'nome,cognome,data_nascita,luogo_nascita,sesso'
    cy.get('input[type="file"]').selectFile({
      contents: Cypress.Buffer.from(emptyCsv),
      fileName: 'empty.csv',
      mimeType: 'text/csv'
    }, { force: true })

    // Should handle gracefully
    cy.get('button').contains('Elabora').should('be.disabled')
  })
})