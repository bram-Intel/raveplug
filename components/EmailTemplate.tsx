interface EmailTemplateProps {
  dataUrl: string;
}

export const EmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({
  dataUrl
}) => (
  <div>
    <h1>Welcome, alamin!</h1>
      <p>below is your qr code</p>
      <div>
        {dataUrl}
      </div>
  </div>
);
