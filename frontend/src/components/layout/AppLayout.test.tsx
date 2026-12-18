import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AppLayout } from './AppLayout'

it('내비게이션 메뉴와 현재 페이지를 렌더링한다', () => {
  const router = createMemoryRouter(
    [{ element: <AppLayout />, children: [{ index: true, element: <p>홈 내용</p> }] }],
    { initialEntries: ['/'] },
  )
  render(<RouterProvider router={router} />)

  expect(screen.getByText('홈 내용')).toBeInTheDocument()
  expect(screen.getAllByRole('link', { name: '대시보드' })).toHaveLength(2)
})
