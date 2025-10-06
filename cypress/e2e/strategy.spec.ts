context('Strategy', () => {
  context('Strategy - supply', () => {
    beforeEach(() => {
      cy.visit('/strategy/101/supply')
    })

    it('supply - should display strategy page with correct elements', () => {
      cy.contains('Terms').should('exist')
      cy.contains('Earn').should('exist')
      cy.contains('Collateral').should('exist')
      cy.contains('Credit').should('exist')
    })

    it('supply - should show strategy parameters', () => {
      cy.contains('APR').should('exist')
      cy.contains('LTV').should('exist')
      cy.contains('Duration').should('exist')
    })

    it('supply - should navigate to supply/start when I click Earn', () => {
      cy.contains('Earn').click()
      cy.url().should('include', '/strategy/101/supply/start')
    })

    context('Supply – start step', () => {
      beforeEach(() => {
        cy.visit('/strategy/101/supply/start')
      })

      it('supply - shows the asset-selection', () => {
        cy.contains('Select Your Lent Asset').should('exist')
        cy.contains('Assets').should('exist')
        cy.get('i[i-pwn-check]').should('be.visible')
      })

      it('supply - errors when you click Confirm with no amount', () => {
        cy.get('i[i-pwn-check]').should('be.visible').first().click()
        cy.contains('Select Amount').should('exist')
        cy.contains('Confirm and Supply')
          .should('be.visible')
          .and('not.be.disabled')
          .click()
        cy.get('i[i-pwn-danger]').should('be.visible')
        cy.get('.p-toast-message.p-toast-message-contrast i[i-pwn-close]').first().click()
      })

      it('supply - check if back button works', () => {
        cy.get('i[i-pwn-close]').first().click()
        cy.url().should('include', '/strategy/101/supply')
      })
    })
  })
  context('Strategy - borrow', () => {
    beforeEach(() => {
      cy.visit('/strategy/101/borrow')
    })

    it('borrow - should display strategy page with correct elements', () => {
      cy.contains('Terms').should('exist')
      cy.contains('Borrow').should('exist')
      cy.contains('Collateral').should('exist')
      cy.contains('Credit').should('exist')
    })

    it('borrow - should show strategy parameters', () => {
      cy.contains('APR').should('exist')
      cy.contains('LTV').should('exist')
      cy.contains('Duration').should('exist')
    })

    it('borrow - should navigate to borrow/start when I click Borrow', () => {
      cy.contains('Borrow').click()
      cy.url().should('include', '/strategy/101/borrow/start')
    })

    context('Borrow – start step', () => {
      beforeEach(() => {
        cy.visit('/strategy/101/borrow/start')
      })

      it('borrow - shows the asset-selection', () => {
        cy.contains('Select Asset to Borrow').should('exist')
        cy.contains('Assets').should('exist')
        cy.get('i[i-pwn-check]').should('be.visible')
      })

      it('borrow - errors when you click Confirm with no amount', () => {
        cy.get('i[i-pwn-check]').should('be.visible').first().click()
        cy.contains('Select Amount').should('exist')
        cy.contains('Borrow').should('exist')
        cy.contains('Lock').should('exist')
        cy.contains('Confirm and Supply')
          .should('be.visible')
          .and('not.be.disabled')
          .click()
        cy.get('i[i-pwn-danger]').should('be.visible')
        cy.get('.p-toast-message.p-toast-message-contrast i[i-pwn-close]').first().click()
      })

      it('borrow - check if back button works', () => {
        cy.get('i[i-pwn-close]').first().click()
        cy.url().should('include', '/strategy/101/borrow')
      })
    })
  })
})
