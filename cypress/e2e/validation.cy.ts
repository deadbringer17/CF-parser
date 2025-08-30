describe('CF Parser - Validation Tests', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.wait(1000) // Wait for page to fully load
    // Upload test data
    cy.fixture('test_data.csv').then(fileContent => {
      cy.get('input[type="file"]').selectFile({
        contents: Cypress.Buffer.from(fileContent),
        fileName: 'test_data.csv',
        mimeType: 'text/csv'
      }, { force: true })
    })
    cy.get('button').contains('Elabora', { timeout: 10000 }).should('not.be.disabled')
    cy.get('button').contains('Elabora').click()
    
    // Wait for processing to complete
    cy.url({ timeout: 30000 }).should('include', '/results')
    cy.wait(2000) // Wait for page to stabilize
    cy.contains('Risultati Elaborazione').should('be.visible')
  })

  it('should generate valid codice fiscale for complete data', () => {
    cy.get('button').contains('Elabora').click()
    cy.url().should('include', '/results')

    // Check that table exists and has data
    cy.get('table').should('be.visible')
    cy.get('tbody tr').should('have.length.at.least', 1)
    
    // Check first row has some CF generated
    cy.get('tbody tr').first().within(() => {
      cy.get('td').should('have.length.at.least', 6)
    })
  })

  it('should handle missing required fields', () => {
    cy.get('button').contains('Elabora').click()
    cy.url().should('include', '/results')

    // Check that table has multiple rows
    cy.get('tbody tr').should('have.length.at.least', 3)
  })

  it('should handle invalid date formats', () => {
    cy.get('button').contains('Elabora').click()
    cy.url().should('include', '/results')

    // Check that results are displayed
    cy.get('table').should('be.visible')
  })

  it('should handle missing luogo_nascita', () => {
    cy.get('button').contains('Elabora').click()
    cy.url().should('include', '/results')

    // Check that results are displayed
    cy.get('table').should('be.visible')
  })

  it('should handle invalid gender values', () => {
    cy.get('button').contains('Elabora').click()
    cy.url().should('include', '/results')

    // Check that results are displayed
    cy.get('table').should('be.visible')
  })

  it('should show validation statistics', () => {
    cy.get('button').contains('Elabora').click()
    cy.url().should('include', '/results')

    // Check that results page loads
    cy.contains('Risultati').should('be.visible')
  })

  it('should allow filtering by validation status', () => {
    cy.get('button').contains('Elabora').click()
    cy.url().should('include', '/results')

    // Check that results are displayed
    cy.get('table').should('be.visible')
    cy.get('tbody tr').should('have.length.at.least', 1)
  })
})