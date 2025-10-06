context('Loans', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  context('My Loans', () => {
    beforeEach(() => {
      cy.visit('/loans')
    })
    it('should display address', () => {
      cy.contains('0x').should('exist')
    })
    it('should display loans page with correct elements', () => {
      cy.contains('Lending').should('exist')
      cy.contains('Borrowing').should('exist')
    })
    it('should display lending page with correct elements', () => {
      cy.contains('Lending').click()
      cy.contains('Status').should('exist')
      cy.contains('In supply:').should('exist')
      cy.contains('In active loans:').should('exist')
      cy.contains('Collateral value:').should('exist')
      cy.contains('Active loans').should('exist')
    })
    it('should display borrowing page with correct elements', () => {
      cy.contains('Borrowing').click()
      cy.contains('Status').should('exist')
      cy.contains('Debt:').should('exist')
      cy.contains('Collateral value:').should('exist')
      cy.contains('Active loans').should('exist')
    })
  })
})
