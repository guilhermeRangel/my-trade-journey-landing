import type { PresentationContent, VideoSectionContent } from './types.ts'

// Para um vídeo local, adicione o arquivo em public e informe o caminho em videoSrc.
// Os IDs do YouTube são alternativas opcionais. Sem vídeo ou playlist, a seção fica oculta.
export const presentationContent: PresentationContent = {
  videoSrc: 'apresentacao.mp4',
  videoId: '',
  playlistId: 'PLLqNbtKqK51w',
  title: 'Como eu penso antes de entrar numa operação',
  videoDescription: 'Neste vídeo, eu me apresento e mostro o que observo antes de decidir se entro ou fico de fora.',
  playlistDescription: 'Na playlist, tu encontra mais exemplos comentados de leitura de mercado, gestão de risco e rotina de operação.',
  playlistLinkLabel: 'Ver a playlist no YouTube',
  playLabel: 'Assistir ao vídeo de apresentação',
  playerTitle: 'Apresentação: como eu penso antes de entrar numa operação',
  unavailableVideoLabel: 'O vídeo de apresentação será disponibilizado aqui.',
}

// Estrutura da galeria preservada para uso futuro; não está montada na landing.
// Preencha youtubeId com o ID do vídeo (o valor depois de "v=" no link).
// null ou um ID inválido mantém o item oculto. Adicione ou remova itens livremente.
export const videoSectionContent: VideoSectionContent = {
  title: 'Vídeos para continuar os estudos.',
  subtitle: 'Leitura de mercado, gestão de risco e rotina. Conteúdos para assistir no seu tempo e revisitar quando precisar.',
  videos: [
    { id: 'video-01', title: 'Vídeo 01', description: 'Um novo conteúdo será adicionado aqui.', youtubeId: null },
    { id: 'video-02', title: 'Vídeo 02', description: 'Um novo conteúdo será adicionado aqui.', youtubeId: null },
    { id: 'video-03', title: 'Vídeo 03', description: 'Um novo conteúdo será adicionado aqui.', youtubeId: null },
    { id: 'video-04', title: 'Vídeo 04', description: 'Um novo conteúdo será adicionado aqui.', youtubeId: null },
    { id: 'video-05', title: 'Vídeo 05', description: 'Um novo conteúdo será adicionado aqui.', youtubeId: null },
    { id: 'video-06', title: 'Vídeo 06', description: 'Um novo conteúdo será adicionado aqui.', youtubeId: null },
  ],
}
