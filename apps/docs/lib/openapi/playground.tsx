/* @proprietary license */

import { parseJson } from '@lomi./shared';
import { DocsApiPlaygroundClient } from '@/components/docs/docs-api-playground';
import { sandboxOnlyOpenApiDocument } from '@/lib/openapi/sandbox-document';
import { getTryItOperation } from '@/lib/openapi/operation-tryit';
import spec from '../../openapi.json';

const SANDBOX_ORIGIN = 'https://sandbox.api.lomi.africa';

const sandboxDocument = sandboxOnlyOpenApiDocument(
  parseJson(JSON.stringify(spec)),
);

type DocsApiPlaygroundProps = {
  method: string;
  path: string;
};

export async function DocsApiPlayground({
  method,
  path: route,
}: DocsApiPlaygroundProps) {
  const operation = getTryItOperation(
    sandboxDocument,
    method,
    route,
    SANDBOX_ORIGIN,
  );
  if (!operation) return null;

  return <DocsApiPlaygroundClient operation={operation} />;
}
