let workerPromise: Promise<void> | undefined

export function ensureMockWorker() {
  if (typeof window === 'undefined') {
    return Promise.resolve()
  }

  workerPromise ??= Promise.all([
    import('msw/browser'),
    import('#/features/auth/api/auth.handlers'),
    import('#/features/service-management/api/service-management.handlers'),
    import('#/features/provider-search/api/provider-search.handlers'),
    import('#/features/booking/api/booking.handlers'),
    import('#/features/reservation-management/api/reservation-management.handlers'),
  ]).then(
    async ([
      { setupWorker },
      { authHandlers },
      { serviceManagementHandlers },
      { providerSearchHandlers },
      { bookingHandlers },
      { reservationManagementHandlers },
    ]) => {
      const worker = setupWorker(
        ...authHandlers,
        ...serviceManagementHandlers,
        ...providerSearchHandlers,
        ...bookingHandlers,
        ...reservationManagementHandlers,
      )

      await worker.start({
        onUnhandledRequest: 'bypass',
        serviceWorker: {
          url: '/mockServiceWorker.js',
        },
      })
    },
  )

  return workerPromise
}
