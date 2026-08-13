import SpaceDashboardOutlinedIcon from '@mui/icons-material/SpaceDashboardOutlined'
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined'
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import type { ComponentType } from 'react'

export interface ItemNavegacao {
  rotulo: string
  caminho: string
  Icone: ComponentType<{ fontSize?: 'small' | 'medium' | 'large' }>
}

export const ITENS_NAVEGACAO: ItemNavegacao[] = [
  { rotulo: 'Painel', caminho: '/', Icone: SpaceDashboardOutlinedIcon },
  { rotulo: 'Plano de Contas', caminho: '/contas-contabeis', Icone: AccountTreeOutlinedIcon },
  { rotulo: 'Exercícios Fiscais', caminho: '/exercicios-fiscais', Icone: EventNoteOutlinedIcon },
  { rotulo: 'Lançamentos', caminho: '/lancamentos', Icone: ReceiptLongOutlinedIcon },
]
