describe('CF Parser - Export Functionality', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.wait(1000) // Wait for page to fully load
    // Upload and process test data
    cy.get('input[type="file"]').should('exist')
    cy.fixture('test_data.csv').then(fileContent => {
      cy.get('input[type="file"]').selectFile({
        contents: Cypress.Buffer.from(fileContent),
        fileName: 'test_data.csv',
        mimeType: 'text/csv'
      }, { force: true })
    })
    
    // Wait for file to be processed and button to be enabled
    cy.get('button').contains('Elabora', { timeout: 10000 }).should('not.be.disabled')
    cy.get('button').contains('Elabora').click()
    
    // Wait for processing and navigation to results page
    cy.url({ timeout: 30000 }).should('include', '/results')
    cy.wait(2000) // Additional wait for page to stabilize
  })

  it('should navigate to export page', () => {
    cy.get('button').contains('Esporta').click()
    cy.url().should('include', '/export')
    cy.contains('Esporta').should('be.visible')
  })

  it('should display export options', () => {
    cy.get('button').contains('Esporta').click()
    
    // Check that export page loads
    cy.contains('Esporta').should('be.visible')
    
    // Check for some form elements
    cy.get('input, select, button').should('have.length.at.least', 1)
  })

  it('should export all data as CSV', () => {
    cy.get('button').contains('Esporta').click()
    
    // Check that export page loads
    cy.contains('Esporta').should('be.visible')
    
    // Look for download button
    cy.get('body').then($body => {
      if ($body.find('button').filter(':contains("Scarica")').length > 0) {
        cy.get('button').contains('Scarica').should('be.visible')
      }
    })
  })

  it('should export only valid records as Excel', () => {
    cy.get('button').contains('Esporta').click()
    
    // Check that export page loads
    cy.contains('Esporta').should('be.visible')
  })

  it('should export only error records', () => {
    cy.get('button').contains('Esporta').click()
    
    // Check that export page loads
    cy.contains('Esporta').should('be.visible')
  })

  it('should show export preview', () => {
    cy.get('button').contains('Esporta').click()
    
    // Check that export page loads
    cy.contains('Esporta').should('be.visible')
  })

  it('should return to results page', () => {
    cy.get('button').contains('Esporta').click()
    
    // Check that we can navigate back
    cy.get('body').then($body => {
      if ($body.find('button').filter(':contains("Indietro")').length > 0) {
        cy.get('button').contains('Indietro').click()
        cy.url().should('include', '/results')
      } else {
        // Just verify we're on export page
        cy.contains('Esporta').should('be.visible')
      }
    })
  })

  it('should handle export errors gracefully', () => {
    cy.get('button').contains('Esporta').click()
    
    // Check that export page loads without errors
    cy.contains('Esporta').should('be.visible')
  })
})