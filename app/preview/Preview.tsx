'use client';

import { PreviewFrame } from '@draft42/convergence-kit/react/client';
import site from '@/convergence.config';
import renderers from '@/blocks/renderers';

type Props = Omit<React.ComponentProps<typeof PreviewFrame>, 'site' | 'renderers'>;

/** Client side of the preview route: the kit's frame with this site's blocks. */
export default function Preview(props: Props) {
  return <PreviewFrame site={site} renderers={renderers} {...props} />;
}
