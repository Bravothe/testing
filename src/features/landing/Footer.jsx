import React from 'react'

const Footer = ({t}) => {
  return (
          <footer id='footer' className='border-t'>
        <div className='mx-auto max-w-7xl px-4 py-8 grid grid-cols-1 gap-6 md:grid-cols-4 text-sm'>
          <div>
            <div className='font-extrabold text-[var(--ev-green)]'>
              <img src="/logos/EV zone Seller PNG Logo 2.png"
              width={200}
                  height={20}
              alt="" />
            </div>
            <div className='mt-1 text-xs text-gray-600'>{t.footerCopy}</div>
          </div>
          <div>
            <div className='font-bold'>Product</div>
            <ul className='mt-2 space-y-1'>
              <li>
                <a href='/auth' className='underline'>
                  {t.signIn}
                </a>
              </li>
              <li>
                <a href='/listings/new' className='underline'>
                  Create listing
                </a>
              </li>
              <li>
                <a href='/exports' className='underline'>
                  Exports Hub
                </a>
              </li>
            </ul>
          </div>
          <div>
            <div className='font-bold'>Resources</div>
            <ul className='mt-2 space-y-1'>
              <li>
                <a href='/settings/policies' className='underline'>
                  Policies
                </a>
              </li>
              <li>
                <a href='/settings/tax' className='underline'>
                  Tax settings
                </a>
              </li>
              <li>
                <a href='/catalog/media-library' className='underline'>
                  Media library
                </a>
              </li>
            </ul>
          </div>
          <div>
            <div className='font-bold'>Get started</div>
            <a href='/auth' className='btn-primary mt-2 inline-block'>
              {t.startSelling}
            </a>
          </div>
        </div>
      </footer>
  )
}

export default Footer